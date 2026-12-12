#include <iostream>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

int main() {
    string s = "2 3 4";
    istringstream eilutes_srautas(s);
    vector<int> skaiciai;
    int skaicius = 0;
    while (eilutes_srautas >> skaicius) {
        skaiciai.push_back(skaicius);
    }
    cout << "[";
    for (int i = 0; i < skaiciai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << skaiciai[i];
    }
    cout << "]" << "\n";
    return 0;
}
