#include <iostream>
#include <string>
#include <vector>

using namespace std;

int main() {
    auto sarasas = vector<string>{string("a"), string("b")};
    string sujungti;
    for (int i = 0; i < sarasas.size(); ++i) {
        if (i > 0) sujungti += "|";
        sujungti += sarasas[i];
    }
    cout << sujungti << "\n";
    return 0;
}
