#include <algorithm>
#include <cctype>
#include <iostream>
#include <string>
#include <vector>

using namespace std;

int main() {
    vector<string> a = {string("b"), string("A"), string("a"), string("B"), string("aa")};
    vector<string> surikiuoti = a;
    stable_sort(surikiuoti.begin(), surikiuoti.end(), [](string pirmas, string antras) {
        for (char& raide : pirmas) {
            raide = tolower(raide);
        }
        for (char& raide_2 : antras) {
            raide_2 = tolower(raide_2);
        }
        return pirmas > antras;
    });
    cout << "[";
    for (int i = 0; i < surikiuoti.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << surikiuoti[i];
    }
    cout << "]" << "\n";
    cout << "[";
    for (int i = 0; i < a.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << a[i];
    }
    cout << "]" << "\n";
    return 0;
}
