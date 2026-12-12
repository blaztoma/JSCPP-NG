#include <iostream>
#include <optional>
using namespace std;

int main(){optional<int> a;cout<<a.has_value();a=3;cout<<" "<<*a;return 0;}
